// Focused visual acceptance for the opening entrance and the departure cut.
// Optional VB_OPENING_FRAMES=1 stores a short frame sequence under tests/shots.
const assert = require('node:assert/strict');
const path = require('node:path');
const { mkdirSync } = require('node:fs');
const { open } = require('./lib.cjs');
const {shipboard}=require('./prologue-shipboard-browser.cjs');
const mobile = process.argv[2] === 'phone';
const [w, h] = mobile ? [390, 844] : [960, 640];

(async () => {
  const [browser, page] = await open({ w, h, touch: mobile, tap: mobile });
  const btn = label => page.getByRole('button', { name: label, exact: true });
  const choose = el => mobile ? el.tap() : el.click();
  const advance = async label => {
    await choose(btn(label));
    await page.waitForTimeout(220);
  };
  const shot = name => page.waitForFunction(id => VB.preludeVisual?.shot === id, name, { polling: 40, timeout: 6000 });
  const readCaption = () => page.locator('.film-speech p').innerText();
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('veyra-burning-2-slot1')));
  const frames = process.env.VB_OPENING_FRAMES === '1';
  const out = path.join(__dirname, 'shots', 'opening-motion-' + (mobile ? 'phone' : 'desktop'));
  let frame = 0;
  if (frames) mkdirSync(out, { recursive: true });
  async function capture(seconds, count) {
    let first, last;
    for (let i = 0; i < count; i++) {
      await page.sim(i ? seconds / (count - 1) : 0);
      if (!frames && i > 0 && i < count - 1) continue;
      await page.evaluate(() => VB.draw());
      last = await page.screenshot(frames ? { path: path.join(out, String(frame++).padStart(3, '0') + '.png') } : {});
      first ??= last;
    }
    assert.ok(!last.equals(first), 'rendered frames change during a single caption');
  }

  try {
    await advance('Begin story');
    await shot('reveal');
    assert.match(await readCaption(), /Ashwater’s refugee evacuation convoy/);
    // Exercise the actual opening control wired by the main adapter. The
    // camera is observed only during normal render, not changed by the test.
    const camera = () => page.evaluate(() => {
      const render = VB.renderer.render;
      let pose;
      VB.renderer.render = function(scene, cam) {
        if (cam?.isPerspectiveCamera) pose = [...cam.position.toArray(), ...cam.quaternion.toArray()];
        return render.call(this, scene, cam);
      };
      try { VB.draw(); } finally { VB.renderer.render = render; }
      return pose;
    });
    await page.sim(.4);
    await advance('Pause motion');
    assert.equal(await btn('Resume motion').count(), 1);
    const frozenPose = await camera(), frozenSave = await save();
    assert.ok(frozenPose?.length === 7, 'actual render camera sampled');
    await page.sim(.8);
    assert.deepEqual(await camera(), frozenPose, 'actual pause holds the opening render camera');
    assert.equal(await page.evaluate(() => VB.preludeVisual?.shot), 'reveal');
    assert.deepEqual(await save(), frozenSave, 'paused motion cannot alter story or save');
    await advance('Resume motion');
    await page.sim(.8);
    assert.notDeepEqual(await camera(), frozenPose, 'ordinary resume advances the opening camera');
    await capture(4, frames ? 17 : 2);
    await advance('Enter the command deck');
    await shot('wide');
    assert.match(await readCaption(), /relay is ready/);
    await capture(3.25, frames ? 14 : 2);
    for (const label of ['Hear Mara’s report', 'Hear Valech', 'Read the dispatch', 'Unseal the civilian manifest']) await advance(label);
    await shot('two');
    assert.match(await readCaption(), /Mara has the relay shuttle ready/);
    await capture(2.5, frames ? 11 : 2);
    await advance('Take the dispatch');
    await shot('launch');
    const before = await save();
    assert.equal(before.flags.prologue, 'briefing');
    assert.match(await readCaption(), /If a name is missing, tell me it’s missing/);
    await capture(6.5, frames ? 27 : 2);
    assert.equal(await page.getByRole('button', { name: 'Proceed to the flight deck', exact: true }).count(), 1);
    assert.deepEqual(await save(), before, 'film motion alone cannot advance the story or save');
    await advance('Proceed to the flight deck');
    assert.equal(await page.evaluate(()=>VB.prologue.stage),'bridgeOrders');
    await shipboard(page,mobile);
    assert.deepEqual(await page.evaluate(() => [VB.prologue.stage, VB.G.mode, VB.G.veh.D.name, VB.ui.isOpen(), VB.preludeVisual]),
      ['flight', 'fly', 'Finch', false, null], 'normal launch restores gameplay to the live Finch');
    assert.equal((await save()).flags.prologue, 'flight');
    assert.deepEqual(page.errs, []);
    console.log(`ok    ${mobile ? 'phone' : 'desktop'} opening cut sequence, captions, story save and ordinary flight handoff`);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
