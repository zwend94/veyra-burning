// Standard fighter launch controls followed by ordinary vector input in orbit.
const assert = require('node:assert/strict');
const { open } = require('./lib.cjs');
const phone = process.argv.includes('phone');

(async () => {
  const [browser, page] = await open({ w: phone ? 844 : 1280, h: phone ? 390 : 800,
    touch: phone, tap: phone, freePointer: true, init: [() => {
      if (localStorage.getItem('veyra-burning-2-slot1')) return;
      localStorage.setItem('veyra-burning-set', JSON.stringify({ quality: 0 }));
      localStorage.setItem('veyra-burning-2-slot1', JSON.stringify({
        v: 2, story: 99, last: 'owned-capital-berth', lastZone: 'kharuun-orbit',
        ship: 'kestrel', owned: ['kestrel'], flags: {
          orbit: 1, flown: 1,
          capitalFleet: { owned: { sentinel: { owned: true } }, active: 'sentinel', zone: 'kharuun-orbit' },
        },
      }));
    }],
  });
  const use = b => phone ? b.tap() : b.click();
  const flight = () => page.evaluate(() => {
    const { veh: v, mode } = VB.G;
    if (!v) return { mode };
    const w = v.pos.clone();
    return { mode, thr: v.thr, vector: v.vector, speed: v.vel.length(),
      lateral: v.vel.dot(w.set(1, 0, 0).applyQuaternion(v.q)),
      forward: v.vel.dot(w.set(0, 0, -1).applyQuaternion(v.q)) };
  });
  const touchDrag = async (node, start, end, duration) => {
    const box = await node.boundingBox();
    const cdp = await page.context().newCDPSession(page);
    const point = ([x,y]) => ({ x: box.x + x * box.width, y: box.y + y * box.height });
    assert.ok(await page.evaluate(({ x, y, id }) => Boolean(document.elementFromPoint(x, y)?.closest('#' + id)), { ...point(start), id: await node.getAttribute('id') }),
      JSON.stringify({ selector: await node.getAttribute('id'), start: point(start), box }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(start)] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(end)] });
    await page.sim(duration);
    const state = await flight();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
    return state;
  };
  try {
    await use(page.getByRole('button', { name: 'Continue', exact: true }));
    await page.settleScene();
    await page.evaluate(() => {
      const { G } = VB, craft = G.vehicles.find(v => v.owned);
      G.api.placeAtPoint(craft.pos.x + 5, craft.pos.y, craft.pos.z);
    });
    await page.sim(.35);
    if (phone) await use(page.locator('#touch [data-act=act]')); else await page.keyboard.press('KeyE');
    await page.sim(8);
    assert.equal((await flight()).mode, 'fly');
    const toggle = page.locator('#touch [data-act=vector]');
    if (phone) {
      await use(page.getByRole('button', { name: 'More touch controls' }));
      await use(toggle);
    } else await page.keyboard.press('KeyZ');
    await page.sim(.45);
    assert.equal((await flight()).vector, true);
    if (phone) await touchDrag(page.locator('#tl-thr'), [.5,.52], [.5,.87], 1.5);
    else {
      await page.keyboard.down('KeyS');
      await page.sim(1.5);
      await page.keyboard.up('KeyS');
    }
    let current = await flight();
    assert.ok(current.thr < -.1 && current.forward < -10, JSON.stringify(current));
    if (phone) {
      current = await touchDrag(page.locator('#tl-stick'), [.15,.68], [.31,.68], 1.2);
    } else {
      await page.keyboard.down('KeyD');
      await page.sim(1.2);
      current = await flight();
      await page.keyboard.up('KeyD');
    }
    assert.ok(current.lateral > 10, JSON.stringify(current));
    if (phone) await use(toggle);
    else await page.keyboard.press('KeyZ');
    await page.sim(2);
    current = await flight();
    assert.ok(!current.vector && current.thr >= 0 && Math.abs(current.lateral) < 4, JSON.stringify(current));
    assert.equal(page.errs.length, 0);
    console.log('PASS fighter launch, reverse thrust, lateral translation and return to standard flight controls');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
