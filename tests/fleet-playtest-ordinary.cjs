// Verify the ordinary-save funding options through real desktop/touch dialogue
// and merchant input; location staging is not a natural inter-zone travel test.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');
(async () => {
  const [browser, p] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800, touch: phone, tap: phone, freePointer: true, init: [() => {
    const slot = 'veyra-burning-2-slot1';
    if (!localStorage.getItem(slot)) localStorage.setItem(slot, JSON.stringify({
      v: 2, story: 99, step: 0, credits: 417, ship: 'kestrel', owned: ['kestrel'], last: 'canopy', lastZone: 'city',
      flags: { orbit: 1, flown: 1, playtestFunding: true },
    }));
  }] });
  const use = async loc => {
    await loc.scrollIntoViewIfNeeded();
    await p.waitForTimeout(220);
    return phone ? loc.tap() : loc.click();
  };
  const act = async () => {
    if (phone) await use(p.locator('#touch [data-act="act"]')); else await p.keyboard.press('KeyE');
    await p.sim(.22); await p.waitForTimeout(400);
  };
  const bank = () => p.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('veyra-burning-2-slot1'));
    return { credits: VB.G.credits, saved: s.credits, marsh: !!s.flags.playtestFleetFunding, odessa: !!s.flags.playtestFunding };
  });
  const stage = async (id, zone) => {
    await p.evaluate(([id, zone]) => VB.spawnAt(id, zone), [id, zone]);
    await p.waitForFunction(([id, zone]) => VB.G.last === id && VB.G.zone === zone && VB.G.mode === 'foot', [id, zone]);
    await p.settleScene();
  };
  const position = async (kind) => {
    await p.evaluate(kind => {
      const q = kind === 'marsh' ? VB.G.npcs.marsh : VB.G.handles.find(h => h.label === 'Browse Arrival Provisions');
      if (!q) throw new Error('Missing expected interaction: ' + kind);
      const n = q.pos;
      VB.G.api.placeAtPoint(n.x, n.y, n.z + 1);
    }, kind);
    await p.sim(.15); await p.waitForTimeout(250);
  };
  const claim = p.getByRole('button', { name: /Claim 10,000,000 credits/ });
  const talk = async () => {
    await position('marsh'); await act();
    const dialog = p.getByRole('dialog', { name: /Marsh/ });
    await dialog.waitFor();
    const next = dialog.getByRole('button', {name:'Next',exact:true});
    for (let i=0;i<8 && await next.isVisible();i++) await use(next);
    assert.equal(await next.isVisible(),false);
  };
  const leave = async () => {
    const d = p.getByRole('dialog', {name: /Marsh/});
    const choice = d.getByRole('button', {name: /Leave|Goodbye/}).last();
    await use(choice); await p.waitForTimeout(350);
  };
  try {
    await use(p.getByRole('button', { name: 'Continue', exact: true }));
    await p.waitForFunction(() => VB.G.zone === 'city' && VB.G.mode === 'foot');
    await p.settleScene();
    await talk();
    await use(claim);
    await p.waitForFunction(() => VB.G.flags.playtestFleetFunding === true);
    assert.deepEqual(await bank(), {credits:10000417,saved:10000417,marsh:true,odessa:true});
    console.log('Claim and persisted grant passed; reloading');
    await p.reload(); await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { timeout: 90000, polling:150 });
    await use(p.getByRole('button', { name: 'Continue', exact: true }));
    await p.settleScene(); await talk();
    assert.equal(await claim.count(), 0); await leave();
    assert.deepEqual(await bank(), {credits:10000417,saved:10000417,marsh:true,odessa:true});
    await stage('zenith','space'); await position('provisions'); await act();
    await use(p.getByRole('button', { name: 'Playtest funding', exact: true }));
    assert.equal(await p.getByRole('button',{name:'Reset funding eligibility',exact:true}).count(),1);
    await use(p.getByRole('button',{name:'Reset 10,000,000-credit funding eligibility',exact:true}));
    assert.deepEqual(await bank(), {credits:10000417,saved:10000417,marsh:false,odessa:true});
    await use(p.getByRole('button',{name:'Close',exact:true}));
    await stage('canopy','city'); await talk(); await use(claim);
    await p.waitForFunction(() => VB.G.flags.playtestFleetFunding === true);
    assert.deepEqual(await bank(), {credits:20000417,saved:20000417,marsh:true,odessa:true});
    assert.equal(p.errs.length, 0);
    console.log('PASS Marsh ordinary 10M claim, Continue duplicate guard, Zenith independent reset, reclaim; Odessa flag retained');
  } catch(error) { console.log('DIAGNOSTIC', await p.evaluate(() => ({ready:document.readyState, vb:!!window.VB, boot:document.getElementById('boot')?.textContent, text:document.body?.innerText?.slice(0,600), zone:window.VB?.G.zone, flags:window.VB?.G.flags?.playtestFleetFunding})).catch(()=>null), p.errs); throw error; } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
