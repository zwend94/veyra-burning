// The title screen's "Cast and models" button: opens the asset workbench over the title, and closes back to it.
// node tests/title-models.cjs [phone]   (screenshot of the open workbench: tests/shots/title-models-open-*.png)
const { open } = require('./lib.cjs');
const phone = process.argv[2] === 'phone';
let bad = 0;
const ok = (c, t) => { console.log((c ? 'ok    ' : 'FAIL  ') + t); if (!c) bad++; };
(async () => {
  // live: the workbench draws from its own frame loop, so frames must be real here
  const [b, p] = await open(phone ? { w: 375, h: 553, tap: true, touch: true, live: true } : { w: 960, h: 540, live: true });
  try {
    const button = p.getByRole('button', { name: 'Cast and models', exact: true });
    const back = p.getByRole('button', { name: 'Back to the game', exact: true });
    const press = l => phone ? l.tap() : l.click();
    ok(await p.locator('.title h1').evaluate(e => e.getBoundingClientRect().top + e.closest('.screen').scrollTop >= -4), 'the game name is still reachable above the longer menu');
    await button.scrollIntoViewIfNeeded();
    await press(button);
    const frame = p.frameLocator('iframe[title="Cast and models"]');
    await frame.locator('body[data-ready="true"]').waitFor({ timeout: 90000 });
    const detail = (await frame.locator('#detail').textContent()).trim();
    ok(detail.startsWith('Asset set') && !detail.includes('unavailable'), 'the workbench loads the cast set from the library: ' + detail);
    await frame.locator('body').evaluate(() => new Promise((done, fail) => { const t = setTimeout(() => fail(new Error('no frames')), 60000), wait = () => assetShowroom.metrics().frames > 3 ? (clearTimeout(t), done()) : requestAnimationFrame(wait); wait(); }));
    ok(await frame.locator('body').evaluate(() => assetShowroom.metrics().triangles > 0), 'the models are drawn');
    const before = await p.evaluate(() => VB.G.time); await p.waitForTimeout(600);
    ok(await p.evaluate(() => VB.G.time) === before, 'the game stops drawing while covered');
    ok(await p.evaluate(() => VB.ui.covered() && !document.querySelector('.screen.title').checkVisibility()), 'the title is hidden and the game knows it is covered');
    await p.screenshot({ path: require('path').join(__dirname, 'shots', `title-models-open-${phone ? 'phone' : 'desktop'}.png`), timeout: 120000 });
    await p.waitForTimeout(220);
    await press(back);
    ok(!(await p.locator('iframe').count()) && await button.isVisible() && await p.evaluate(() => !VB.ui.covered() && VB.G.mode === 'title'), 'Back removes the workbench and returns to the title');
    if (!phone) {
      await press(button); await p.waitForTimeout(220); await p.keyboard.press('Escape');
      ok(!(await p.locator('iframe').count()) && await button.isVisible(), 'Escape closes it too');
    }
    ok(!p.errs.length, 'no page errors');
  } finally { await b.close(); }
  if (bad) process.exitCode = 1;
})();
