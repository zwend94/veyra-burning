// Landscape touch acceptance of the normal crisis shop sheet with seeded cargo.
const assert = require('node:assert/strict');
const { run } = require('./lib.cjs');

run(async p => {
  await p.evaluate(async () => {
    VB.G.flags.econ = { ...VB.G.flags.econ, events: [{ id: 'cough', age: 0 }] };
    VB.G.cargo.medgel = 4;
    (await import('/js/shop.js')).openShop('sable');
  });
  await p.waitForTimeout(280);
  const press = async key => {
    const button = p.locator(`[data-k="${key}"]`);
    await button.scrollIntoViewIfNeeded();
    const hit = await button.evaluate(el => {
      const { x, y, width, height } = el.getBoundingClientRect();
      const cx = x + width / 2, cy = y + height / 2;
      return el.contains(document.elementFromPoint(cx, cy)) ? { x: cx, y: cy } : null;
    });
    assert.ok(hit, `touch target ${key} is visible and unobstructed`);
    await p.touchscreen.tap(hit.x, hit.y);
    await p.waitForTimeout(230);
  };
  const read = () => p.evaluate(() => ({
    credits: VB.G.credits,
    cargo: VB.G.cargo.medgel || 0,
    deed: VB.G.flags.deeds?.['crisis.cough'] || null,
    last: VB.G.last,
    zone: VB.G.lastZone,
  }));
  const before = await read();
  await p.shot('crisis-phone-before');
  await press('crisis-cough');
  const after = await read();
  assert.deepEqual(after, { ...before, credits: before.credits + 560, cargo: 0, deed: 'relieved@halden' });
  assert.equal(await p.locator('[data-k="crisis-cough"]').count(), 0, 'the offer disappears after delivery');
  await p.shot('crisis-phone-after');
  await press('close');
  await p.reload();
  await p.waitForFunction(() => window.VB && !document.getElementById('boot'), null, { polling: 100, timeout: 90000 });
  await p.getByRole('button', { name: 'Continue', exact: true }).tap();
  await p.waitForFunction(() => VB.G.mode === 'foot' && !VB.ui.isOpen(), null, { polling: 50 });
  assert.deepEqual(await read(), after, 'Continue restores the exact credits, cargo, deed and recovery place');
  console.log('ok    landscape touch crisis delivery, single receipt and Continue');
}, { w: 844, h: 390, touch: true, tap: true }).catch(error => { console.error(error); process.exitCode = 1; });
